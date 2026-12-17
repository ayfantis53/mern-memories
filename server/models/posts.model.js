// npm installs
import mongoose from "mongoose";


/**
 * Represents a single Post entry created by a user.
 * @typedef {Object} postSchema
 * @property {string} title        - The identifying title of post.
 * @property {string} message      - The descriptive text or content of the goal entry.
 * @property {string} name         - The name text of author.
 * @property {string} creator      - The name text of author.
 * @property {string} tags         - Tags used to query the post.
 * @property {string} selectedFile - File to upload for picture in post.
 * @property {list} likes          - Users who like the post.
 * @property {list} comments       - Texts other users can leave about the post.
 * @property {Date} createdAt      - Time of creation.
 */

// assign the Mongoose Schema constructor function and create a new schema object.
const postSchema = mongoose.Schema({
    title:        String,
    message:      String,
    name:         String,
    creator:      String,
    tags:         [String],
    selectedFile: String,
    likes:{ 
        type: [String], default: []     
    },
    comments:{ 
        type: [String], default: []     
    },
    createdAt:{ 
        type: Date, default: new Date()
    },
});

// create a model using schema definition.
const PostMessage = mongoose.model('PostMessage', postSchema);


// Default exports used because we are exporting a single primary Object from this module.
export default PostMessage;