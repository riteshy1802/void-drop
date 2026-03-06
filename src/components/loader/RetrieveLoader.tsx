"use client";

import React, { useState, useEffect } from "react";

const DataInterceptor: React.FC<{ isSecret?: boolean }> = ({ isSecret = false }) => {
  const [decodedText, setDecodedText] = useState("");
  const accentColor = isSecret ? "#FF007A" : "#CCFF00";

  const messages = [
    "SEARCHING",
    "DECRYPTING",
    "VALIDATING",
    "LOADING",
  ];

  useEffect(() => {
    const interval = setInterval(() => {

      setDecodedText(
        messages[Math.floor(Math.random() * messages.length)]
      );

    }, 250);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-4">

      <style>{`

      .void-container{
        position:relative;
        width:500px;
        height:300px;
        background:${isSecret ? "#0a0005" : "var(--background)"};
        margin-top:2rem;
        margin-bottom:2rem;
        overflow:hidden;
        display:flex;
        align-items:center;
        justify-content:center;
      }


      /* SCANLINES */

      .void-container::before{
        content:" ";
        position:absolute;
        inset:0;

        background:
        linear-gradient(
        rgba(18,16,16,0) 50%,
        rgba(0,0,0,0.25) 50%),

        linear-gradient(
        90deg,
        rgba(255,0,0,0.03),
        rgba(0,255,0,0.01),
        rgba(0,0,255,0.03)
        );

        background-size:100% 3px,3px 100%;

        z-index:20;

        pointer-events:none;
      }



      /* DATA PARTICLES */

      .particle{
        position:absolute;
        height:2px;
        background:${accentColor};

        box-shadow:
        0 0 8px ${accentColor},
        0 0 12px ${accentColor};

        animation:flyIn .8s linear infinite;
      }


      @keyframes flyIn{

        0%{
          transform:translateX(300px);
          opacity:0;
          width:60px;
        }

        20%{opacity:1;}

        80%{opacity:1;}

        100%{
          transform:translateX(-200px);
          opacity:0;
          width:4px;
        }

      }



      /* EXTRACTION BEAM */

      .extractor-beam{

        position:absolute;

        right:50%;

        width:300px;
        height:150px;

        background:
        radial-gradient(
        ellipse at right,
        "${isSecret ? "rgba(255,0,122,0.3)" : "rgba(204,255,0,0.3)"} 0%,"
        transparent 70%
        );

        clip-path:
        polygon(
        0 30%,
        100% 45%,
        100% 55%,
        0 70%
        );

        animation:beamPulse .2s infinite;

      }


      @keyframes beamPulse{

        0%,100%{opacity:0.4;}

        50%{opacity:0.7;}

      }



      /* =====================
         HYPERSPEED CHARACTER
      ======================*/

      .loader{

        position:absolute;

        animation:speeder .4s linear infinite;

        z-index:10;

        transform:scale(.9);

      }


      .loader > span{

        height:5px;
        width:35px;

        background:white;

        position:absolute;

        top:-19px;
        left:60px;

        border-radius:2px 10px 1px 0;

      }


      .base span{

        position:absolute;

        width:0;
        height:0;

        border-top:6px solid transparent;

        border-right:100px solid white;

        border-bottom:6px solid transparent;

      }


      .base span:before{

        content:"";

        height:22px;
        width:22px;

        border-radius:50%;

        background:white;

        position:absolute;

        right:-110px;
        top:-16px;

      }


      .base span:after{

        content:"";

        position:absolute;

        border-right:55px solid white;

        border-bottom:16px solid transparent;

        top:-16px;
        right:-98px;

      }


      .face{

        position:absolute;

        height:12px;
        width:20px;

        background:white;

        border-radius:20px 20px 0 0;

        transform:rotate(-40deg);

        right:-125px;
        top:-15px;

      }


      .face:after{

        content:"";

        height:12px;
        width:12px;

        background:white;

        right:4px;
        top:7px;

        position:absolute;

        transform:rotate(40deg);

        border-radius:0 0 0 2px;

      }



      .loader > span > span{

        width:30px;
        height:1px;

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



      /* CHARACTER MOTION */

      @keyframes speeder{

        0%{transform:translate(2px,1px) scale(.9)}

        50%{transform:translate(-1px,3px) scale(.9)}

        100%{transform:translate(2px,-1px) scale(.9)}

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

      `}</style>


      <div className="void-container">

        {/* DATA PARTICLES */}

        {[...Array(15)].map((_, i) => (

          <div
            key={i}
            className="particle"
            style={{
              top:`${15 + i*5}%`,
              animationDelay:`${Math.random()*0.6}s`
            }}
          />

        ))}



        {/* EXTRACTION BEAM */}

        <div className="extractor-beam"/>



        {/* HYPERSPEED CHARACTER */}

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



        {/* STATUS */}

        <div className="absolute top-2 sm:top-4 !left-12 sm:left-4 font-mono text-xs sm:text-xs flex flex-col gap-1" style={{ color: accentColor }}>

          <span>&gt; WAIT_A_MOMENT</span>

          <span>&gt; COLLATING_PACKETS...</span>

          <span>&gt; {decodedText}</span>

        </div>


      </div>

    </div>
  );
};

export default DataInterceptor;