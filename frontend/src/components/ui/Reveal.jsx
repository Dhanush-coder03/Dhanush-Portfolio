import { useInView } from '../../hooks/useInView';

// Fades + lifts its content in when scrolled into view.
// Children with style={{'--i': n}} stagger by ~80ms each (see .reveal CSS).
export default function Reveal({ as: Tag = 'div', className = '', children, ...rest }) {
  const [ref, inView] = useInView();
  return (
    <Tag ref={ref} className={`reveal ${inView ? 'is-in' : ''} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
