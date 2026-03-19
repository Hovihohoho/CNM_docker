const { dynamodb } = require('./src/models/db');

const params = {
    TableName: "Products",
    KeySchema: [{ AttributeName: "id", KeyType: "HASH" }],
    AttributeDefinitions: [{ AttributeName: "id", AttributeType: "S" }],
    ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 }
};

dynamodb.createTable(params, (err) => {
    if (err) console.error("Lỗi:", err);
    else console.log("Đã tạo bảng Products thành công!");
});