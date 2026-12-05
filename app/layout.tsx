import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {title:'Little Ta-Da',description:'A little surprise. A lot of happy.',icons:{icon:'/favicon.svg'}};
export default function Layout({children}:Readonly<{children:React.ReactNode}>) {return <html lang="en"><body>{children}</body></html>}
