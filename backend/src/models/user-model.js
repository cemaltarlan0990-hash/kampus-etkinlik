import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  // unique: aynı e-postayla ikinci hesap olmasın. lowercase + trim:
  // "Ayse@X.com " ile "ayse@x.com" aynı hesap sayılsın.
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  // Düz parola hiçbir zaman yazılmaz; alanın adı içinde ne olduğunu söyler.
  passwordHash: { type: String, required: true },
}, {
  timestamps: true,
  toJSON: {
    // res.json(user) burayı çağırır: hash ve __v hiçbir yanıta sızmasın.
    // register, login, /me hepsinde kendiliğinden gizlenir.
    transform(doc, ret) {
      delete ret.passwordHash;
      delete ret.__v;
      return ret;
    },
  },
});

export const User = mongoose.model("User", userSchema);
