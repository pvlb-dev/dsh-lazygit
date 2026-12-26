/** Lazygit info tab: project links, non-affiliation notice and licenses. */
export function LazygitInfo({ t }) {
  return (
    <section className="dsh-lazygit-info">
      <h2 className="dsh-lazygit-info-title">{t('info')}</h2>
      <div className="dsh-lazygit-about">
        <h3>{t('aboutTitle')}</h3>
        <p>{t('aboutWhat')}</p>
        <p>{t('aboutTerminal')}</p>
        <p>{t('aboutNotAffiliated')}</p>
        <ul>
          <li>
            <a href="https://github.com/jesseduffield/lazygit" target="_blank" rel="noreferrer">Lazygit</a>
            {' '}— {t('aboutLazygit')}
          </li>
          <li>
            <a href="https://git.pvlb.dev/dsh-plugins/dsh-lazygit" target="_blank" rel="noreferrer">dsh-lazygit</a>
            {' '}— {t('aboutProject')}
          </li>
        </ul>
        <p>
          {t('aboutLicenses')}{' '}
          <a href="https://git.pvlb.dev/dsh-plugins/dsh-lazygit/src/branch/master/LICENSE" target="_blank" rel="noreferrer">Plugin</a>
          {' · '}
          <a href="https://github.com/jesseduffield/lazygit/blob/v0.68.0/LICENSE" target="_blank" rel="noreferrer">Lazygit</a>
        </p>
      </div>
    </section>
  )
}
