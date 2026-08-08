// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title StudentPortfolio
 * @dev Verifiable Student Credentials Storage (Projects, Grades, Certificates)
 * Target Networks: Polygon Amoy Testnet (Chain ID: 80002) / Ethereum Sepolia (Chain ID: 11155111)
 */
contract StudentPortfolio {
    
    address public owner;
    
    struct Record {
        uint256 id;
        address student;
        string recordType; // "project", "grade", or "certificate"
        string title;
        string description;
        string ipfsHash;
        address issuer;
        uint256 timestamp;
    }

    uint256 public recordCount;
    mapping(uint256 => Record) public records;
    mapping(address => uint256[]) private studentRecordIds;
    mapping(address => bool) public isIssuer;

    address[] private issuerList;

    event RecordIssued(
        uint256 indexed recordId,
        address indexed student,
        address indexed issuer,
        string recordType,
        string title,
        string ipfsHash,
        uint256 timestamp
    );
    event IssuerAdded(address indexed issuer, address indexed addedBy);
    event IssuerRemoved(address indexed issuer, address indexed removedBy);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only contract owner can perform this action");
        _;
    }

    modifier onlyIssuer() {
        require(isIssuer[msg.sender] || msg.sender == owner, "Caller is not an authorized issuer");
        _;
    }

    constructor() {
        owner = msg.sender;
        isIssuer[msg.sender] = true;
        issuerList.push(msg.sender);
        emit IssuerAdded(msg.sender, msg.sender);
    }

    function issueRecord(
        address _student,
        string calldata _recordType,
        string calldata _title,
        string calldata _description,
        string calldata _ipfsHash
    ) external onlyIssuer returns (uint256) {
        require(_student != address(0), "Invalid student address");
        require(bytes(_title).length > 0, "Title required");
        require(bytes(_ipfsHash).length > 0, "IPFS hash required");

        recordCount++;
        uint256 newRecordId = recordCount;

        Record memory newRecord = Record({
            id: newRecordId,
            student: _student,
            recordType: _recordType,
            title: _title,
            description: _description,
            ipfsHash: _ipfsHash,
            issuer: msg.sender,
            timestamp: block.timestamp
        });

        records[newRecordId] = newRecord;
        studentRecordIds[_student].push(newRecordId);

        emit RecordIssued(
            newRecordId,
            _student,
            msg.sender,
            _recordType,
            _title,
            _ipfsHash,
            block.timestamp
        );

        return newRecordId;
    }

    function getStudentRecords(address _student) external view returns (Record[] memory) {
        uint256[] memory ids = studentRecordIds[_student];
        Record[] memory result = new Record[](ids.length);

        for (uint256 i = 0; i < ids.length; i++) {
            result[i] = records[ids[i]];
        }

        return result;
    }

    function getRecordById(uint256 _id) external view returns (Record memory) {
        require(_id > 0 && _id <= recordCount, "Record ID does not exist");
        return records[_id];
    }

    function addIssuer(address _issuer) external onlyOwner {
        require(_issuer != address(0), "Invalid issuer address");
        require(!isIssuer[_issuer], "Issuer already authorized");

        isIssuer[_issuer] = true;
        issuerList.push(_issuer);
        emit IssuerAdded(_issuer, msg.sender);
    }

    function removeIssuer(address _issuer) external onlyOwner {
        require(isIssuer[_issuer], "Address is not an active issuer");
        require(_issuer != owner, "Cannot remove contract owner");

        isIssuer[_issuer] = false;
        
        // Remove from list array
        for (uint256 i = 0; i < issuerList.length; i++) {
            if (issuerList[i] == _issuer) {
                issuerList[i] = issuerList[issuerList.length - 1];
                issuerList.pop();
                break;
            }
        }

        emit IssuerRemoved(_issuer, msg.sender);
    }

    function getAllIssuers() external view returns (address[] memory) {
        return issuerList;
    }

    function isAdmin(address _addr) external view returns (bool) {
        return _addr == owner;
    }
}
