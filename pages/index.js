// pages/index.js
import dynamic from 'next/dynamic';

const HereMap = dynamic(() => import('../components/HereMap.client'), { ssr: false });

export default function Home() {
  return (
    <main>
      <HereMap />
    </main>
  );
}
