"use client"

import HyperSpeedLoader from "./HyperSeepdLoader"

export const Loading = ({text="LOADING....", bgColor} : {text?:string, bgColor?:string}) => {
    return (
        <div className="w-full min-h-[60vh] sm:min-h-screen flex items-center flex-col justify-center px-4" style={{ backgroundColor: bgColor || 'var(--background)' }}>
            <div className="pr-12 sm:pr-28">
                <HyperSpeedLoader/>
            </div>
            <p className="italic font-bold text-xl sm:text-3xl text-center">
                {text}
            </p>
        </div>
    )
}