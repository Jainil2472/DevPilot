import  PublicRoutes from "#/routes/AppRoutes"
import {ReactQueryDevtools} from "@tanstack/react-query-devtools"
function App() {

  return (
    <>
      <PublicRoutes />
      <ReactQueryDevtools/>
    </>
  )
}
  
export default App
