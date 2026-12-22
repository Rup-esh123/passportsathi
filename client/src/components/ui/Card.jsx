import React from 'react';

export const Card = ({ children, className = '', elevated = false, ...props }) => {
  return (
    <div
      className={`rounded-xl border border-border bg-card text-card-foreground ${
        elevated ? 'shadow-elevated' : 'shadow-sm'
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = '', ...props }) => {
  return (
    <div className={`flex flex-col space-y-1.5 p-5 sm:p-6 ${className}`} {...props}>
      {children}
    </div>
  );
};

export const CardTitle = ({ children, className = '', ...props }) => {
  return (
    <h3 className={`text-lg font-semibold leading-none tracking-tight text-foreground ${className}`} {...props}>
      {children}
    </h3>
  );
};

export const CardDescription = ({ children, className = '', ...props }) => {
  return (
    <p className={`text-sm text-muted-foreground ${className}`} {...props}>
      {children}
    </p>
  );
};

export const CardContent = ({ children, className = '', ...props }) => {
  return (
    <div className={`p-5 sm:p-6 pt-0 ${className}`} {...props}>
      {children}
    </div>
  );
};

export const CardFooter = ({ children, className = '', ...props }) => {
  return (
    <div className={`flex items-center p-5 sm:p-6 pt-0 border-t border-border mt-4 ${className}`} {...props}>
      {children}
    </div>
  );
};

export default Card;
