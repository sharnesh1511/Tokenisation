// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract Marketplace is ReentrancyGuard, Ownable {
    struct Order {
        uint256 id;
        address seller;
        address tokenAddress;
        uint256 tokenAmount;
        uint256 pricePerToken;
        bool active;
    }

    uint256 public nextOrderId;
    mapping(uint256 => Order) public orders;
    uint256 public platformFeeBps;

    event OrderCreated(uint256 indexed orderId, address indexed seller, address tokenAddress, uint256 tokenAmount, uint256 pricePerToken);
    event OrderFilled(uint256 indexed orderId, address indexed buyer, uint256 tokenAmount, uint256 totalPrice);
    event OrderCancelled(uint256 indexed orderId);

    constructor(uint256 _feeBps) Ownable(msg.sender) {
        platformFeeBps = _feeBps;
    }

    function createSellOrder(
        address _tokenAddress,
        uint256 _tokenAmount,
        uint256 _pricePerToken
    ) external nonReentrant returns (uint256) {
        require(_tokenAmount > 0, "Amount must be > 0");
        require(_pricePerToken > 0, "Price must be > 0");

        IERC20 token = IERC20(_tokenAddress);
        require(token.transferFrom(msg.sender, address(this), _tokenAmount), "Token transfer failed");

        uint256 orderId = nextOrderId++;
        orders[orderId] = Order({
            id: orderId,
            seller: msg.sender,
            tokenAddress: _tokenAddress,
            tokenAmount: _tokenAmount,
            pricePerToken: _pricePerToken,
            active: true
        });

        emit OrderCreated(orderId, msg.sender, _tokenAddress, _tokenAmount, _pricePerToken);
        return orderId;
    }

    function buyOrder(uint256 _orderId) external payable nonReentrant {
        Order storage order = orders[_orderId];
        require(order.active, "Order not active");

        uint256 totalPrice = order.tokenAmount * order.pricePerToken;
        require(msg.value >= totalPrice, "Insufficient ETH");

        order.active = false;

        uint256 fee = (totalPrice * platformFeeBps) / 10000;
        uint256 sellerProceeds = totalPrice - fee;

        IERC20(order.tokenAddress).transfer(msg.sender, order.tokenAmount);
        payable(order.seller).transfer(sellerProceeds);

        if (msg.value > totalPrice) {
            payable(msg.sender).transfer(msg.value - totalPrice);
        }

        emit OrderFilled(_orderId, msg.sender, order.tokenAmount, totalPrice);
    }

    function cancelOrder(uint256 _orderId) external nonReentrant {
        Order storage order = orders[_orderId];
        require(order.active, "Order not active");
        require(order.seller == msg.sender, "Not order owner");

        order.active = false;
        IERC20(order.tokenAddress).transfer(msg.sender, order.tokenAmount);

        emit OrderCancelled(_orderId);
    }

    function setFee(uint256 _feeBps) external onlyOwner {
        require(_feeBps <= 1000, "Fee too high");
        platformFeeBps = _feeBps;
    }

    function withdrawFees() external onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }
}
