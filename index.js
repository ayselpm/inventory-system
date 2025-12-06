const express = require('express');
const app = express();

app.use(express.json());

app.use('/products', require('./routes/products'));
app.use('/suppliers', require('./routes/suppliers'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
