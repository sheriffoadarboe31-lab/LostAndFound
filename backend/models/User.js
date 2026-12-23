// ============================================================
// models/User.js: defines what a user looks like in MongoDB
// ============================================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // library that hashes passwords

// The schema = the rules every user document must follow.
const userSchema = new mongoose.Schema(
    {
        // User's full name. Required, and extra spaces at the ends are removed.
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
        },

        // Email is used to log in, so it must be unique.
        // lowercase: 'A@x.com' and 'a@x.com' count as the same email.
        // match: a simple check that the text looks like an email address.
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
        },

        // Stored as a HASH (scrambled text), never as plain text.
        // The hashing happens in the pre('save') function below.
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [6, 'Password must be at least 6 characters'],
        },

        // Used for authorization: what this user is allowed to do.
        // enum: only these two values are accepted.
        // default: new users are students unless we say otherwise.
        role: {
            type: String,
            enum: ['student', 'admin'],
            default: 'student',
        },
    },
    { timestamps: true } // adds createdAt and updatedAt automatically
);

// ------------------------------------------------------------
// Runs automatically BEFORE a user is saved to the database.
// ------------------------------------------------------------
userSchema.pre('save', async function () {
    // If the password was not changed (for example, only the name
    // was edited), do nothing. Otherwise we would hash a hash.
    if (!this.isModified('password')) return;

    // "salt" = random text mixed in, so two users with the same
    // password still get different hashes. 10 = how strong it is.
    const salt = await bcrypt.genSalt(10);

    // Replace the plain password with its hash.
    this.password = await bcrypt.hash(this.password, salt);
});

// ------------------------------------------------------------
// A helper method we will call during login.
// It compares the password typed by the user with the stored hash.
// Returns true or false.
// ------------------------------------------------------------
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// ------------------------------------------------------------
// Hide the password whenever a user is turned into JSON,
// so it is never sent back to the frontend by mistake.
// ------------------------------------------------------------
userSchema.set('toJSON', {
    transform: (doc, ret) => {
        delete ret.password;
        return ret;
    },
});

// Create the model. Mongoose will use a collection named "users".
module.exports = mongoose.model('User', userSchema);