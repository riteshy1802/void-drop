import React from "react";

const HyperSpeedLoader: React.FC = () => {
  return (
    <>
      <style>
        {`
        .hyperspeed-container {
          position: relative;
          width: 400px;
          height: 200px;
          display:flex;
          align-items:center;
          justify-content:center;
          overflow:hidden;
        }

        @media (max-width: 640px) {
          .hyperspeed-container {
            width: 320px;
            height: 160px;
          }
          
          .loader {
            transform: scale(0.8);
          }
          
          @keyframes speeder{
            0%{transform:translate(2px,1px) scale(0.8)}
            50%{transform:translate(-1px,3px) scale(0.8)}
            100%{transform:translate(2px,-1px) scale(0.8)}
          }
        }

        /* CHARACTER */

        .loader {
          position: absolute;
          animation: speeder 0.4s linear infinite;
          z-index: 10;
        }

        .loader > span {
          height: 5px;
          width: 35px;
          background: white;
          position: absolute;
          top: -19px;
          left: 60px;
          border-radius: 2px 10px 1px 0;
        }

        .base span {
          position: absolute;
          width: 0;
          height: 0;
          border-top: 6px solid transparent;
          border-right: 100px solid white;
          border-bottom: 6px solid transparent;
        }

        .base span:before {
          content: "";
          height: 22px;
          width: 22px;
          border-radius: 50%;
          background: white;
          position: absolute;
          right: -110px;
          top: -16px;
        }

        .base span:after {
          content: "";
          position: absolute;
          border-right: 55px solid white;
          border-bottom: 16px solid transparent;
          top: -16px;
          right: -98px;
        }

        .face {
          position: absolute;
          height: 12px;
          width: 20px;
          background: white;
          border-radius: 20px 20px 0 0;
          transform: rotate(-40deg);
          right: -125px;
          top: -15px;
        }

        .face:after {
          content: "";
          height: 12px;
          width: 12px;
          background: white;
          right: 4px;
          top: 7px;
          position: absolute;
          transform: rotate(40deg);
          border-radius: 0 0 0 2px;
        }

        /* SHORT AIR LINES */

        .loader > span > span{
          width: 30px;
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
          width:20%;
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
          0%{transform:translate(2px,1px)}
          50%{transform:translate(-1px,3px)}
          100%{transform:translate(2px,-1px)}
        }

        @keyframes fazer1{
          0%{left:0}
          100%{left:-80px;opacity:0}
        }

        @keyframes fazer2{
          0%{left:0}
          100%{left:-100px;opacity:0}
        }

        @keyframes fazer3{
          0%{left:0}
          100%{left:-50px;opacity:0}
        }

        @keyframes fazer4{
          0%{left:0}
          100%{left:-150px;opacity:0}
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
          100%{left:-100%;opacity:0}
        }

        @keyframes lf4{
          0%{left:200%}
          100%{left:-100%;opacity:0}
        }

        `}
      </style>

      <div className="hyperspeed-container">

        {/* LONG AIR FLOW */}
        <div className="longfazers">
          <span></span>
          <span></span>
          <span></span>
          <span></span>
        </div>

        {/* CHARACTER */}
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

export default HyperSpeedLoader;