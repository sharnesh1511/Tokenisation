// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract LendingPool is ReentrancyGuard, Ownable {
    struct Loan {
        address borrower;
        address tokenAddress;
        uint256 collateralAmount;
        uint256 loanAmount;
        uint256 interestRate;
        uint256 startTime;
        bool active;
        bool liquidated;
    }

    uint256 public nextLoanId;
    mapping(uint256 => Loan) public loans;
    uint256 public collateralRatio = 150;
    uint256 public baseInterestRate = 500;
    uint256 public liquidationThreshold = 120;

    event LoanCreated(uint256 indexed loanId, address indexed borrower, uint256 collateral, uint256 loanAmount);
    event LoanRepaid(uint256 indexed loanId, address indexed borrower, uint256 repayAmount);
    event LoanLiquidated(uint256 indexed loanId, address indexed liquidator);

    constructor() Ownable(msg.sender) {}

    receive() external payable {}

    function borrow(
        address _tokenAddress,
        uint256 _collateralAmount,
        uint256 _tokenPrice
    ) external nonReentrant returns (uint256) {
        require(_collateralAmount > 0, "Collateral required");

        IERC20 token = IERC20(_tokenAddress);
        require(token.transferFrom(msg.sender, address(this), _collateralAmount), "Transfer failed");

        uint256 collateralValue = _collateralAmount * _tokenPrice;
        uint256 maxLoan = (collateralValue * 100) / collateralRatio;

        require(address(this).balance >= maxLoan, "Insufficient pool liquidity");

        uint256 loanId = nextLoanId++;
        loans[loanId] = Loan({
            borrower: msg.sender,
            tokenAddress: _tokenAddress,
            collateralAmount: _collateralAmount,
            loanAmount: maxLoan,
            interestRate: baseInterestRate,
            startTime: block.timestamp,
            active: true,
            liquidated: false
        });

        payable(msg.sender).transfer(maxLoan);

        emit LoanCreated(loanId, msg.sender, _collateralAmount, maxLoan);
        return loanId;
    }

    function repay(uint256 _loanId) external payable nonReentrant {
        Loan storage loan = loans[_loanId];
        require(loan.active, "Loan not active");
        require(loan.borrower == msg.sender, "Not borrower");

        uint256 elapsed = block.timestamp - loan.startTime;
        uint256 interest = (loan.loanAmount * loan.interestRate * elapsed) / (10000 * 365 days);
        uint256 totalRepay = loan.loanAmount + interest;

        require(msg.value >= totalRepay, "Insufficient repayment");

        loan.active = false;

        IERC20(loan.tokenAddress).transfer(msg.sender, loan.collateralAmount);

        if (msg.value > totalRepay) {
            payable(msg.sender).transfer(msg.value - totalRepay);
        }

        emit LoanRepaid(_loanId, msg.sender, totalRepay);
    }

    function liquidate(uint256 _loanId, uint256 _currentPrice) external nonReentrant onlyOwner {
        Loan storage loan = loans[_loanId];
        require(loan.active, "Loan not active");
        require(!loan.liquidated, "Already liquidated");

        uint256 currentCollateralValue = loan.collateralAmount * _currentPrice;
        uint256 ratio = (currentCollateralValue * 100) / loan.loanAmount;
        require(ratio < liquidationThreshold, "Collateral ratio healthy");

        loan.active = false;
        loan.liquidated = true;

        emit LoanLiquidated(_loanId, msg.sender);
    }

    function getLoan(uint256 _loanId) external view returns (Loan memory) {
        return loans[_loanId];
    }

    function setCollateralRatio(uint256 _ratio) external onlyOwner {
        require(_ratio >= 110, "Ratio too low");
        collateralRatio = _ratio;
    }

    function depositLiquidity() external payable onlyOwner {
        require(msg.value > 0, "Must send ETH");
    }
}
