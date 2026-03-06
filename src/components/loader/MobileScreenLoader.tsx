import React from "react";

const MobileScreenLoader: React.FC = () => {
  return (
    <>
      <style>
        {`
        .hyperspeed-container {
          position: relative;
          width: 100%;
          max-width: 300px;
          height: 140px;
          display:flex;
          align-items:center;
          justify-content:center;
          overflow:hidden;
          margin:auto;
        }

        /* CHARACTER */

        .loader {
          position: absolute;
          transform: scale(0.75);
          animation: speeder 0.4s linear infinite;
          z-index: 10;
        }

        .loader > span {
          height: 4px;
          width: 26px;
          background: white;
          position: absolute;
          top: -14px;
          left: 40px;
          border-radius: 2px 8px 1px 0;
        }

        .base span {
          position: absolute;
          width: 0;
          height: 0;
          border-top: 5px solid transparent;
          border-right: 70px solid white;
          border-bottom: 5px solid transparent;
        }

        .base span:before {
          content: "";
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: white;
          position: absolute;
          right: -76px;
          top: -12px;
        }

        .base span:after {
          content: "";
          position: absolute;
          border-right: 40px solid white;
          border-bottom: 12px solid transparent;
          top: -12px;
          right: -70px;
        }

        .face {
          position: absolute;
          height: 9px;
          width: 14px;
          background: white;
          border-radius: 20px 20px 0 0;
          transform: rotate(-40deg);
          right: -88px;
          top: -11px;
        }

        .face:after {
          content: "";
          height: 9px;
          width: 9px;
          background: white;
          right: 3px;
          top: 5px;
          position: absolute;
          transform: rotate(40deg);
          border-radius: 0 0 0 2px;
        }

        /* SHORT AIR LINES */

        .loader > span > span{
          width: 22px;
          height: 1px;
          background:white;
          position:absolute;
        }

        .loader > span > span:nth-child(1){
          animation:fazer1 .2s linear infinite;
        }

        .loader > span > span:nth-child(2){
          top:3px;
          animation:fazer2 .4s linear infinite;
        }

        .loader > span > span:nth-child(3){
          top:1px;
          animation:fazer3 .4s linear infinite;
          animation-delay:-1s;
        }

        .loader > span > span:nth-child(4){
          top:4px;
          animation:fazer4 1s linear infinite;
          animation-delay:-1s;
        }

        /* LONG AIR LINES */

        .longfazers{
          position:absolute;
          width:100%;
          height:100%;
        }

        .longfazers span{
          position:absolute;
          height:2px;
          width:25%;
          background:white;
          opacity:0.1;
        }

        .longfazers span:nth-child(1){
          top:20%;
          animation:lf .6s linear infinite;
        }

        .longfazers span:nth-child(2){
          top:40%;
          animation:lf2 .8s linear infinite;
        }

        .longfazers span:nth-child(3){
          top:60%;
          animation:lf3 .6s linear infinite;
        }

        .longfazers span:nth-child(4){
          top:80%;
          animation:lf4 .5s linear infinite;
        }

        /* KEYFRAMES */

        @keyframes speeder{
          0%{transform:translate(2px,1px) scale(0.75)}
          50%{transform:translate(-1px,3px) scale(0.75)}
          100%{transform:translate(2px,-1px) scale(0.75)}
        }

        @keyframes fazer1{
          0%{left:0}
          100%{left:-60px;opacity:0}
        }

        @keyframes fazer2{
          0%{left:0}
          100%{left:-70px;opacity:0}
        }

        @keyframes fazer3{
          0%{left:0}
          100%{left:-40px;opacity:0}
        }

        @keyframes fazer4{
          0%{left:0}
          100%{left:-100px;opacity:0}
        }

        @keyframes lf{
          0%{left:200%}
          100%{left:-200%;opacity:0}
        }

        @keyframes lf2{
          0%{left:200%}
          100%{left:-200%;opacity:0}
        }

        @keyframes lf3{
          0%{left:200%}
          100%{left:-120%;opacity:0}
        }

        @keyframes lf4{
          0%{left:200%}
          100%{left:-120%;opacity:0}
        }

        `}
      </style>

      <div className="hyperspeed-container">

        <div className="longfazers">
          <span></span>
          <span></span>
          <span></span>
          <span></span>
        </div>

        <div className="loader">
          <span>
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </span>

          <div className="base">
            <span></span>
            <div className="face"></div>
          </div>
        </div>

      </div>
    </>
  );
};

export default MobileScreenLoader;