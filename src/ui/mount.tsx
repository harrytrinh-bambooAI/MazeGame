import { render } from 'preact';
import type { App } from '@/app/App';
import { Root } from './screens';
import './styles.css';

export function mountUi(app: App, el: HTMLElement) {
  render(<Root app={app} />, el);
}
