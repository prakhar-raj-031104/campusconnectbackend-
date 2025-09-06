// server/models/requestModel.js
const db = require('../config/db');

const createRequest = (requestData, callback) => {
    const { itemName, numberOfItems, byDate, probableLocation, offeredMoney, predictedPrice, notes, image, userId } = requestData;

    const sql = `
        INSERT INTO item_requests (item_name, number_of_items, by_date, probable_location, offered_money, predicted_price, notes, image, user_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    console.log("DB insert values:", requestData);

    db.query(sql, [itemName, numberOfItems, byDate, probableLocation, offeredMoney, predictedPrice, notes, image, userId], (err, result) => {
        if (err) return callback(err);
        callback(null, result.insertId);
    });
};


module.exports = {
    createRequest,
};
