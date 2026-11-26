import { Page, Button, Arrow } from '../components/motion'

export default function NotFound() {
  return (
    <Page title="Not found — Cantica" className="inner not-found">
      <p className="eyebrow">404</p>
      <h1 className="display-xl">Off the rail.</h1>
      <p className="lead">This page doesn’t exist, or the piece moved.</p>
      <Button to="/shop" icon={<Arrow />}>Back to the shop</Button>
    </Page>
  )
}
