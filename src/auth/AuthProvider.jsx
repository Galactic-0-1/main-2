import React, { createContext, useContext, useEffect, useState } from 'react'
import SplashScreen from '../pages/SplashScreen';
const AuthContext =  createContext(null)
export function   AuthProvider({ children }) {
    const [isAuthenticated, setIsAuthenticated]= useState(false)
      const [storageKey, setStorageKey] = useState(null);
            const [emaildata, setEmaildata] = useState(null);
   const [loading, setLoading] = useState(true);
     const [userId, setUserId] = useState(null); // ✅ ADD THIS
   console.log(isAuthenticated)
const [ deviceId,setdeviceId] = useState(null)
   // Check session on app load / refresh
   useEffect(()=>{
    async function checkSession() {
        try{
            const res =  await fetch("http://localhost:3000/me",{
          credentials: "include"
        })
          if(res.ok){
             setUserId(res.userId);
             setdeviceId(res.deviceId)
            setIsAuthenticated(true)
        }
         else {
          setIsAuthenticated(false);
        }
        }finally{
            setLoading(false)
        }
      
    }
    checkSession()
   },[])
 return (
  <AuthContext.Provider value={{ isAuthenticated, setIsAuthenticated,storageKey, setStorageKey ,emaildata, setEmaildata,  setUserId,userId, deviceId,setdeviceId}}>
    {loading ? <SplashScreen /> : children}
  </AuthContext.Provider>
);

}
export function useAuth(){
    return useContext(AuthContext)
}
export default AuthContext