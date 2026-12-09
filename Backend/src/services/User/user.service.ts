import {User} from '../../models/user.model.js'
import {z} from 'zod';
import {signupValidator, loginValidator, resendEmailValidator} from '../../validators/Auth/auth.validators.js'
import 'dotenv/config'
import type { searchUsersValidator } from '../../validators/User/user.validators.js';
import { escapeRegex } from '../../utils/escapeRegex.js';

export async function listUsers( userId: string) {
    
    const users = await User.find({
        status: "ACTIVE",
        isEmailVerified: true,

    })
    .select("_id username")
}


export async function searchUsersByUsername(
    currentUserId: string,
    input: z.infer<typeof searchUsersValidator>
) {
    const safeQuery = escapeRegex(input.q);
    
    // Prefix match (^...) uses the username index much better than a mid-string wildcard
    const users = await User.find({
        _id: { $ne: currentUserId },
        status: "ACTIVE",
        isEmailVerified: true,
        username: { $regex: `^${safeQuery}`, $options: "i" },
    })
    .select("_id username")
    .sort({ username: 1 })
    .limit(input.limit)
    .lean();
    return users;
}
    




    //update user 
    // export async function updateUser(input: z.infer<typeof >, projectId: string, userId: string) {
        
    // }
