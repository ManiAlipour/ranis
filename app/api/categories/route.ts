import connectDB from '@/utils/db';import Category from '@/models/Category';import {NextResponse} from 'next/server';import {fail} from '@/lib/api';
export async function GET(){try{await connectDB();const categories=await Category.find({isActive:true}).sort({sortOrder:1,name:1}).lean();return NextResponse.json({message:'',data:categories});}catch(e){return fail(e);}}
