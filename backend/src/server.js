import express from 'express'
import path, { dirname } from 'path'
import { fileURLToPath } from 'url'
import parkRoutes from './routes/parkRoutes.js'

const app = express();
const PORT = process.env.PORT || 5003 



app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
})