const Notice = ({ title, children, action }) => (
  <div className="flex flex-col items-start py-10">
    <p className="text-xl font-black">{title}</p>
    <p className="mt-2 max-w-prose text-muted">{children}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default Notice;
