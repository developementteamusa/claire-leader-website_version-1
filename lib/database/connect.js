import mongoose from 'mongoose';
const cache=globalThis.__clgMongo??(globalThis.__clgMongo={promise:null});
export async function connect(uri){if(mongoose.connection.readyState===1)return mongoose.connection;if(!cache.promise)cache.promise=mongoose.connect(uri,{serverSelectionTimeoutMS:7000,maxPoolSize:10,autoIndex:false}).catch(e=>{cache.promise=null;throw e});await cache.promise;return mongoose.connection;}
