import { LeftTopBar, RightTopBar } from "./index"

export const Header = () => {
  return (
    <header className="flex justify-between items-center py-4 px-8 border-b border-slate-700 bg-slate-50 dark:bg-black/30 dark:bg-black/50 backdrop-blur-sm">
        <div className="flex-1">
            <LeftTopBar/>
        </div>
        <div className="flex-1 flex justify-end">
            <RightTopBar/>
        </div>
    </header>
  )
}
