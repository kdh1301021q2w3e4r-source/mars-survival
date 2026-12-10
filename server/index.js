import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
const app=express();
app.get('/',(_,res)=>res.send('MARS SURVIVAL multiplayer server is running.'));
const httpServer=createServer(app);
const io=new Server(httpServer,{cors:{origin:'*',methods:['GET','POST']}});
const players=new Map();
io.on('connection',socket=>{
 players.set(socket.id,{id:socket.id,x:0,y:0,z:0});
 socket.emit('players',[...players.values()]);
 socket.broadcast.emit('player-joined',{id:socket.id});
 socket.on('move',position=>{
  const p=players.get(socket.id);if(!p)return;
  p.x=Number(position.x)||0;p.y=Number(position.y)||0;p.z=Number(position.z)||0;
  socket.broadcast.emit('player-moved',p);
 });
 socket.on('disconnect',()=>{players.delete(socket.id);io.emit('player-left',socket.id);});
});
const port=process.env.PORT||3001;
httpServer.listen(port,()=>console.log(`Mars multiplayer server listening on ${port}`));
