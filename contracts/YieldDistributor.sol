// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract YieldDistributor is Ownable, ReentrancyGuard {
    mapping(address => uint256) public claimableYield;
    uint256 public totalDistributed;

    event YieldDeposited(address indexed holder, uint256 amount);
    event YieldClaimed(address indexed holder, uint256 amount);

    constructor() Ownable(msg.sender) {}

    function depositYield(address[] calldata holders, uint256[] calldata amounts) external payable onlyOwner {
        require(holders.length == amounts.length, "Length mismatch");
        uint256 totalAmount = 0;
        for (uint256 i = 0; i < holders.length; i++) {
            claimableYield[holders[i]] += amounts[i];
            totalAmount += amounts[i];
            emit YieldDeposited(holders[i], amounts[i]);
        }
        require(msg.value >= totalAmount, "Insufficient ETH sent");
        totalDistributed += totalAmount;
    }

    function claimYield() external nonReentrant {
        uint256 amount = claimableYield[msg.sender];
        require(amount > 0, "Nothing to claim");
        claimableYield[msg.sender] = 0;
        payable(msg.sender).transfer(amount);
        emit YieldClaimed(msg.sender, amount);
    }

    function getClaimable(address holder) external view returns (uint256) {
        return claimableYield[holder];
    }
}
