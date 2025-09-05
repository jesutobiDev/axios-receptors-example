import { useLogin } from "../auth.services"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { loginSchema } from "../auth.schema"
import type { LoginInput } from "../auth.schema"

const Login = () => {
    const {mutate:login} = useLogin()
  const {
    register,
    handleSubmit,
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema)
  })

  const onSubmit = (data: LoginInput) => {
    login(data)
  }

  return (
    <form action="" onSubmit={handleSubmit(onSubmit)}>
        <h1>Login Page</h1>
        <input type="email" {...register("email")} placeholder="Email" />
        <input type="password" {...register("password")} placeholder="Password" />
        <button type="submit">Login</button>
    </form>
  )
}

export default Login