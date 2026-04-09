import './Card.css';

const Card = ({ children, className = '', onClick, ...props }) => {
  const cardClasses = `card ${onClick ? 'card-clickable' : ''} ${className}`.trim();

  return (
    <div className={cardClasses} onClick={onClick} {...props}>
      {children}
    </div>
  );
};

export default Card;
