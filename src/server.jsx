import { renderToString } from "react-dom/server";
import App from "./App";
export { routes } from "./content";
export const render = (route) => renderToString(<App route={route} />);
