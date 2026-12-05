import connectDB from '@/utils/db';
import User from '@/models/User';
import { requireUser, fail, jsonBody, bad } from '@/lib/api';
import { updateUserProfileSchema } from '@/validators/user';
import { NextResponse } from 'next/server';
export async function GET() { const {user,response}=await requireUser(); if(response)return response; try { await connectDB(); const me=await User.findById(user!.userId).select('-passwordHash -phoneVerifiedCodeHash -phoneVerifiedCodeExpiresAt'); if(!me)return bad('کاربر یافت نشد.',404); return NextResponse.json({message:'',data:me}); } catch(e){return fail(e);} }
export async function PATCH(req:Request) { const {user,response}=await requireUser(); if(response)return response; const parsed=updateUserProfileSchema.safeParse(await jsonBody(req)); if(!parsed.success)return bad(parsed.error.issues[0]?.message||'درخواست نامعتبر است.'); try { await connectDB(); const me=await User.findByIdAndUpdate(user!.userId,{$set:parsed.data},{new:true,runValidators:true}).select('-passwordHash -phoneVerifiedCodeHash -phoneVerifiedCodeExpiresAt'); if(!me)return bad('کاربر یافت نشد.',404); return NextResponse.json({message:'اطلاعات ذخیره شد.',data:me}); }catch(e){return fail(e);} }
