import { io } from 'socket.io-client';
// 온라인 서버 주소를 배포한 뒤 VITE_SERVER_URL 환경 변수로 지정하세요.
// 서버가 연결되지 않아도 싱글플레이는 정상적으로 실행됩니다.
export function connectMultiplayer(onStatus=()=>{},onPlayers=()=>{}){
 const url=import.meta.env.VITE_SERVER_URL;
 if(!url){onStatus('온라인 서버 주소가 설정되지 않았습니다. 싱글플레이로 진행합니다.');return null;}
 const socket=io(url,{transports:['websocket','polling'],reconnectionAttempts:4,timeout:5000});
 socket.on('connect',()=>onStatus('온라인 서버 연결 완료'));
 socket.on('connect_error',()=>onStatus('온라인 서버 연결 대기 중'));
 socket.on('players',onPlayers);
 return socket;
}
