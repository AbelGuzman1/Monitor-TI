import * as React from 'react'
type Theme='light'|'dark'
type Preference=Theme|'system'
interface ThemeContextValue{theme:Theme;preference:Preference;setPreference:(p:Preference)=>void;toggleTheme:()=>void}
const ThemeContext=React.createContext<ThemeContextValue|undefined>(undefined)
export function ThemeProvider({children}:{children:React.ReactNode}){
 const [preference,setPreference]=React.useState<Preference>(()=>{const v=localStorage.getItem('support-hub-theme');return v==='dark'||v==='system'?v:'light'})
 const [systemDark,setSystemDark]=React.useState(()=>window.matchMedia('(prefers-color-scheme: dark)').matches)
 React.useEffect(()=>{const media=window.matchMedia('(prefers-color-scheme: dark)');const change=()=>setSystemDark(media.matches);media.addEventListener('change',change);return()=>media.removeEventListener('change',change)},[])
 const theme:Theme=preference==='system'?(systemDark?'dark':'light'):preference
 React.useEffect(()=>{document.documentElement.classList.toggle('dark',theme==='dark');localStorage.setItem('support-hub-theme',preference)},[theme,preference])
 return <ThemeContext.Provider value={{theme,preference,setPreference,toggleTheme:()=>setPreference(theme==='light'?'dark':'light')}}>{children}</ThemeContext.Provider>
}
export function useTheme(){const ctx=React.useContext(ThemeContext);if(!ctx)throw new Error('useTheme requiere ThemeProvider');return ctx}
