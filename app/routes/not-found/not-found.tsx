import Page from "~/components/Page/Page";
import Button from "~/components/Button/Button";
import type { Route } from "./+types/not-found";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import i18n from "~/i18n/i18n";
import styles from "./not-found.module.scss"

export function meta({ }: Route.MetaArgs) {
	return [
		{ title: i18n.t("notFound.title") },
		{ name: "description", content: i18n.t("error.notFound") },
	];
}

export default function NotFound() {
	const { t } = useTranslation()
	const navigate = useNavigate()

	return (
		<Page className={styles.notFound}>
			<h1 className={styles.code}>404</h1>
			<p>{t("error.notFound")}</p>
			<Button onClick={() => navigate("/")}>
				{t("error.goHome")}
			</Button>
		</Page>
	)
}
