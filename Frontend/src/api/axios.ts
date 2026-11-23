import axios from "axios"


const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json"
    }
})
export default api;



//   const [username,setUsername] = useState<string>("")
//   const [email,setEmail] = useState<string>("")
//   const [password,setPassword] = useState<string>("")
//   const [confirmPassword,setConfirmPassword] = useState<string>("")
//     const signupMutation = useSignup();


//   const handleSignup = (e: React.SubmitEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     signupMutation.mutate({
//       username,
//       email,
//       password: confirmPassword,
//     })
//   }
