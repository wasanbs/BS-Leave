import React from 'react';

interface LinkCardProps {
  href: string;
  title: string;
  image?: string;
}

const LinkCard: React.FC<LinkCardProps> = ({ href, title, image }) => {
  return (
    <a
      href={href}
      className="flex items-center p-4 rounded-lg shadow-md mb-4 bg-white bg-opacity-20 backdrop-blur-lg hover:bg-opacity-30 transition-all duration-300"
    >
      {image && <img src={image} alt={title} className="w-12 h-12 rounded-full mr-4" />}
      <div className="flex-grow">
        <h3 className="text-lg font-bold text-white">{title}</h3>
      </div>
    </a>
  );
};

export default LinkCard;
