import {Response} from "express";
import {AuthRequest} from "../middlewares/authMiddleware.js";
import {Account} from "../models/Account.js";
import zernio from "../config/zernio.js";

// get all accounts
// get /api/accounts
export const getAccounts = async (req: AuthRequest, res: Response) => {
    try {
        const accounts = await Account.find({user: req.user._id});
        res.json(accounts);
    } catch (error: any) {
        res.status(500).json({message: error?.message || "Server Error"});
    }
}

// add account
// post /api/accounts
export const addAccount = async (req: AuthRequest, res: Response) => {
    try {
        const {platform, handle, avatarUrl} = req.body;

        const account = await Account.create({user: req.user._id, platform, handle, avatarUrl});
        res.status(201).json(account);
    } catch (error: any) {
        res.status(500).json({message: error?.message || "Server Error"});
    }
}

// disconnect account
// delete /api/accounts/:id
export const disconnectAccount = async (req: AuthRequest, res: Response) => {
    try {
        const account = await Account.findOne({_id: req.params.id, user: req.user._id})
        if (!account) {
            res.status(404).json({message: 'Account not found'});
            return;
        }
        if (account.zernioAccountId) {
            try {
                await zernio.accounts.deleteAccount({path: {accountId: account.zernioAccountId}})
            } catch (error: any) {
                res.status(500).json({message: error?.response?.message || error?.message});
                return;
            }
        }

        await account.deleteOne()
        res.json({message: 'Account deleted successfully.'})
    } catch (error: any) {
        res.status(500).json({message: error?.message || "Server Error"});
    }
}