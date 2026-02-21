import DataInterceptor from "./RetrieveLoader";

export default function LoadingScreenAfterCodeInput(){
    return (
        <div className="flex flex-col items-center justify-center h-[90vh] gap-6">
            <DataInterceptor/>
        </div>
    )
}