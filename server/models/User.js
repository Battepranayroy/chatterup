import mongoose from "mongoose";
import bcrypt from "bcryptjs"

const userSchema= new mongoose.Schema(
    {
        name:{
            type:String,
            required:true,
            trim:true
        },
        email:{
            type:String,
            required:true,
            trim:true,
            unique:true,
            lowercase:true
        },
        password:{
            type: String,
            required: true,
            select: false, // password won't be returned in queries by default
        },
        avatar: {
            type: String,
            // We generate an avatar URL using the username (DiceBear API — free avatars)
            default: function () {
                     return `https://api.dicebear.com/7.x/initials/svg?seed=${this.name}`;
                 },
        },
        isOnline: {
            type: Boolean,
            default: false,
        },
        lastSeen: {
            type: Date,
            default: Date.now,
         },

    },
    {
    timestamps: true, // Auto-adds createdAt and updatedAt fields
  }
);

userSchema.pre("save",async function(next){
    //only hash if password was modified
    if(!this.isModified("password"))
        return ;

    const salt=await bcrypt.genSalt(12);
    this.password=await bcrypt.hash(this.password,salt);
    
});

userSchema.methods.comparePassword=async function(candidatePassword){
    return bcrypt.compare(candidatePassword,this.password);
}

export default mongoose.model("User",userSchema);