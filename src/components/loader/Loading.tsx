"use client"

import HyperSpeedLoader from "./HyperSeepdLoader"

export const Loading = ({text="LOADING...."} : {text?:string}) => {
    return (
        <div className="w-screen absolute top-0 z-[-50] h-screen flex items-center flex-col justify-center bg-black">
            <div className="pr-28">
                <HyperSpeedLoader/>
            </div>
            <p className="italic font-bold text-3xl">
                {text}
            </p>
        </div>
    )
}