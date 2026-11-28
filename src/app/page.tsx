/* 
    / - Home Page 
*/

import Image from "next/image";

export default function Home() {
    return (
        <section>
            <div>
                <h1>Welcome to PawFinder</h1>
                <Image
                    src="/"
                    alt="PawFinder"
                    width={500}
                    height={300}
                    />
            </div>
        </section>
            
  );
}
