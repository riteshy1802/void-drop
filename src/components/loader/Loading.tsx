"use client"

import HyperSpeedLoader from "./HyperSeepdLoader"

export const Loading = ({text="LOADING....", bgColor} : {text?:string, bgColor?:string}) => {
    return (
        <div className="w-full h-screen flex items-center flex-col justify-center" style={{ backgroundColor: bgColor || 'var(--background)' }}>
            <div className="pr-28">
                <HyperSpeedLoader/>
            </div>
            <p className="italic font-bold text-3xl">
                {text}
            </p>
        </div>
    )
}