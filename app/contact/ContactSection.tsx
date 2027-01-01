import {EmailRow} from "./ContactDetails";
import {InquiryForm} from "./InquiryForm";
import {Badge} from "./Badge";

export function ContactSection(){
  return <section id="contact" aria-labelledby="contact-title">
    <InquiryForm/>
    <div className="contact-pitch">
      <h2 id="contact-title">Let’s build<br/>something<br/>better.</h2>
      <p>Tell me what you’re working on, even if it’s still a sketch.</p>
      <EmailRow/>
    </div>
    <Badge/>
  </section>;
}
