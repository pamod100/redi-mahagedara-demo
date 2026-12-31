import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata={title:'රෙදි මහගෙදර | Online order management demo',description:'Independent online fabric business management concept by Dopmin Technologies.',robots:{index:false,follow:false},icons:{icon:'/redi-logo.png'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>;}
