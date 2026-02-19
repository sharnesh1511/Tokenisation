export const PropertyTokenABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function whitelisted(address) view returns (bool)",
  "function propertyId() view returns (string)",
  "function tokenPrice() view returns (uint256)",
  "function setWhitelisted(address account, bool status)",
  "function batchWhitelist(address[] accounts)",
  "function mint(address to, uint256 amount)",
  "event Transfer(address indexed from, address indexed to, uint256 value)",
  "event Whitelisted(address indexed account, bool status)",
  "event PropertyTokensMinted(address indexed to, uint256 amount)",
] as const;

export const MarketplaceABI = [
  "function nextOrderId() view returns (uint256)",
  "function orders(uint256) view returns (uint256 id, address seller, address tokenAddress, uint256 tokenAmount, uint256 pricePerToken, bool active)",
  "function platformFeeBps() view returns (uint256)",
  "function createSellOrder(address tokenAddress, uint256 tokenAmount, uint256 pricePerToken) returns (uint256)",
  "function buyOrder(uint256 orderId) payable",
  "function cancelOrder(uint256 orderId)",
  "event OrderCreated(uint256 indexed orderId, address indexed seller, address tokenAddress, uint256 tokenAmount, uint256 pricePerToken)",
  "event OrderFilled(uint256 indexed orderId, address indexed buyer, uint256 tokenAmount, uint256 totalPrice)",
  "event OrderCancelled(uint256 indexed orderId)",
] as const;

export const YieldDistributorABI = [
  "function claimableYield(address) view returns (uint256)",
  "function totalDistributed() view returns (uint256)",
  "function depositYield(address[] holders, uint256[] amounts) payable",
  "function claimYield()",
  "function getClaimable(address holder) view returns (uint256)",
  "event YieldDeposited(address indexed holder, uint256 amount)",
  "event YieldClaimed(address indexed holder, uint256 amount)",
] as const;

export const LendingPoolABI = [
  "function nextLoanId() view returns (uint256)",
  "function loans(uint256) view returns (address borrower, address tokenAddress, uint256 collateralAmount, uint256 loanAmount, uint256 interestRate, uint256 startTime, bool active, bool liquidated)",
  "function collateralRatio() view returns (uint256)",
  "function baseInterestRate() view returns (uint256)",
  "function borrow(address tokenAddress, uint256 collateralAmount, uint256 tokenPrice) returns (uint256)",
  "function repay(uint256 loanId) payable",
  "function getLoan(uint256 loanId) view returns (tuple(address borrower, address tokenAddress, uint256 collateralAmount, uint256 loanAmount, uint256 interestRate, uint256 startTime, bool active, bool liquidated))",
  "event LoanCreated(uint256 indexed loanId, address indexed borrower, uint256 collateral, uint256 loanAmount)",
  "event LoanRepaid(uint256 indexed loanId, address indexed borrower, uint256 repayAmount)",
  "event LoanLiquidated(uint256 indexed loanId, address indexed liquidator)",
] as const;
