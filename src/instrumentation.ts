import {registerOTel} from '@vercel/otel';

export function register(){
    registerOTel({
        serviceName:"void-drop",
    })
    console.log('✓ Initialized');
}