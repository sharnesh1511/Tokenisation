// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract PropertyToken is ERC20, Ownable {
    mapping(address => bool) public whitelisted;
    string public propertyId;
    uint256 public tokenPrice;

    event Whitelisted(address indexed account, bool status);
    event PropertyTokensMinted(address indexed to, uint256 amount);

    constructor(
        string memory _name,
        string memory _symbol,
        string memory _propertyId,
        uint256 _initialSupply,
        uint256 _tokenPrice,
        address _owner
    ) ERC20(_name, _symbol) Ownable(_owner) {
        propertyId = _propertyId;
        tokenPrice = _tokenPrice;
        whitelisted[_owner] = true;
        _mint(_owner, _initialSupply);
    }

    function setWhitelisted(address account, bool status) external onlyOwner {
        whitelisted[account] = status;
        emit Whitelisted(account, status);
    }

    function batchWhitelist(address[] calldata accounts) external onlyOwner {
        for (uint256 i = 0; i < accounts.length; i++) {
            whitelisted[accounts[i]] = true;
            emit Whitelisted(accounts[i], true);
        }
    }

    function mint(address to, uint256 amount) external onlyOwner {
        require(whitelisted[to], "Recipient not whitelisted");
        _mint(to, amount);
        emit PropertyTokensMinted(to, amount);
    }

    function _update(
        address from,
        address to,
        uint256 value
    ) internal override {
        if (from != address(0) && to != address(0)) {
            require(whitelisted[from], "Sender not whitelisted");
            require(whitelisted[to], "Recipient not whitelisted");
        }
        super._update(from, to, value);
    }
}
