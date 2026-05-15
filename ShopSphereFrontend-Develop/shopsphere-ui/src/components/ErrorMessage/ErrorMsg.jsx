import { CircleAlert } from 'lucide-react';
const ErrorMsg = ({ msg }) => msg ? (
        <p className="flex items-center gap-1 mt-1 text-[10px] text-red-500 font-bold uppercase tracking-tight">
            <CircleAlert className="size-3" /> {msg}
        </p>
    ) : null;

export default ErrorMsg;