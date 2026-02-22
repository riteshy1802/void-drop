import React from "react";

const Character: React.FC = () => {
  return (
    <>
      <style>
        {`
        .hs-logo-char {
          position: relative;
          width: 120px;
          height: 60px;
        }

        /* CHARACTER BODY */

        .hs-runner {
          position: absolute;
          animation: hs-shake 0.4s linear infinite;
        }

        /* BACK AIR STREAMS (shortened) */

        .hs-air span{
          position:absolute;
          width:20px;
          height:1px;
          background:white;
          opacity:0.7;
        }

        .hs-air span:nth-child(1){
          top:10px;
          left:40px;
          animation: hs-air1 .4s linear infinite;
        }

        .hs-air span:nth-child(2){
          top:14px;
          left:40px;
          animation: hs-air2 .6s linear infinite;
        }

        .hs-air span:nth-child(3){
          top:18px;
          left:40px;
          animation: hs-air3 .5s linear infinite;
        }

        /* BODY SHAPE */

        .hs-body span {
          position:absolute;
          width:0;
          height:0;
          border-top:4px solid transparent;
          border-right:45px solid white;
          border-bottom:4px solid transparent;
        }

        .hs-body span:before {
          content:"";
          height:10px;
          width:10px;
          border-radius:50%;
          background:white;
          position:absolute;
          right:-50px;
          top:-7px;
        }

        .hs-body span:after {
          content:"";
          position:absolute;
          border-right:25px solid white;
          border-bottom:8px solid transparent;
          top:-8px;
          right:-44px;
        }

        .hs-face {
          position:absolute;
          height:6px;
          width:10px;
          background:white;
          border-radius:10px 10px 0 0;
          transform: rotate(-40deg);
          right:-58px;
          top:-7px;
        }
        .hs-face:after {
          content: "";
          height: 6.5px;
          width: 6.5px;
          background: white;
          right: 2px;
          top: 3.5px;
          position: absolute;
          transform: rotate(40deg);
          border-radius: 0 0 0 2px;
        }

        /* KEYFRAMES */

        @keyframes hs-shake{
          0%{transform:translate(1px,0)}
          50%{transform:translate(-1px,1px)}
          100%{transform:translate(1px,0)}
        }

        @keyframes hs-air1{
          0%{transform:translateX(0);opacity:1}
          100%{transform:translateX(-30px);opacity:0}
        }

        @keyframes hs-air2{
          0%{transform:translateX(0);opacity:1}
          100%{transform:translateX(-40px);opacity:0}
        }

        @keyframes hs-air3{
          0%{transform:translateX(0);opacity:1}
          100%{transform:translateX(-35px);opacity:0}
        }
        `}
      </style>

      <div className="hs-logo-char">

        <div className="hs-runner">

          <div className="hs-air">
            <span />
            <span />
            <span />
          </div>

          <div className="hs-body">
            <span />
            <div className="hs-face"/>
          </div>

        </div>

      </div>
    </>
  );
};

export default Character;