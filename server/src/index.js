// npm installs
import cors       from 'cors';
import dotenv     from 'dotenv';
import express    from 'express';
import mongoose   from 'mongoose';
import bodyParser from 'body-parser';

// project imports
import userRoutes from '../routes/user.routes.js';
import postRoutes from '../routes/posts.routes.js';


/** --------------------------------------------------------------------------
 * Main server entry point for the MERN application.
 * Configures middleware, connects to MongoDB, and initializes routes.
 * -------------------------------------------------------------------------- */
dotenv.config();                                    // returns an object of parsed .env file.

const app = express();                              // inititalize express.

// Middleware setup (CORS Needs to be above app.use routes).
app.use(cors());                                    // Enable Cross-Origin Resource Sharing.
app.use(bodyParser.json({ limit: "30mb", extended: true }));
app.use(bodyParser.urlencoded({ limit: "30mb", extended: true }));

// Route setup to databases.
app.use('/api/user',  userRoutes);
app.use('/api/posts', postRoutes);

// set port env variables.
const port          = process.env.PORT || 5000;
const mongoAtlasURL = process.env.ATLAS_URI;

// Start the server & connect to database, PORT.
mongoose.connect(mongoAtlasURL)
    .then(() => app.listen(port, () => { console.log(`Server listening on port ${port}`); }))
    .catch((error) => console.log( error.message ));