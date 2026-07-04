import React, { useEffect, useRef } from 'react';
import styles from './ContextMenu.module.css';

interface ContextMenuProps {
  x: number;
  y: number;
  nodeId: string | null;
  onClose: () => void;
  onRename: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  x, y, nodeId, onClose, onRename, onDuplicate, onDelete
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  if (!nodeId) return null;

  return (
    <div 
      ref={menuRef}
      className={styles.menu} 
      style={{ left: x, top: y }}
    >
      <div className={styles.item} onClick={onRename}>Rename</div>
      <div className={styles.item} onClick={onDuplicate}>Duplicate</div>
      <div className={styles.divider} />
      <div className={`${styles.item} ${styles.danger}`} onClick={onDelete}>Delete</div>
    </div>
  );
};
