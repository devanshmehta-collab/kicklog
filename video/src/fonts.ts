import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

loadCormorant("normal", { weights: ["300", "400", "500"], subsets: ["latin"] });
loadCormorant("italic", { weights: ["300", "400", "500"], subsets: ["latin"] });
loadInter("normal", { weights: ["400", "500", "600"], subsets: ["latin"] });
