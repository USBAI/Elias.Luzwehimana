import { ClarityTag } from "@/components/clarity";
import { InlineScript } from "@/components/inline-script";
import { Journey } from "@/components/journey";
import { StoryProvider } from "@/components/story";
import { SLUG, STORE_KEY } from "@/lib/record";

/* A visitor who opened a company version before goes back to it, before anything is drawn. */
const GO_BACK = `try{var v=localStorage.getItem(${JSON.stringify(STORE_KEY)});if(v&&${SLUG}.test(v)){document.documentElement.style.visibility="hidden";location.replace("/"+v)}}catch(e){}`;

export default function Home() {
  return (
    <>
      <InlineScript html={GO_BACK} />
      <StoryProvider>
        <main>
          <Journey />
          <ClarityTag version="main" />
        </main>
      </StoryProvider>
    </>
  );
}
