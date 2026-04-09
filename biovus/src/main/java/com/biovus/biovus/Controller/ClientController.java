package com.biovus.biovus.Controller;

import com.biovus.biovus.Services.EmailService;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.biovus.biovus.Entity.ClientEntity;
import com.biovus.biovus.Services.ClientService;

@RestController
@RequestMapping("/client")
@CrossOrigin(origins = "http://127.0.0.1:5500")
public class ClientController {
    
    
    @Autowired
    private ClientService clientService;

    

    @GetMapping("/all")
    public List<?> getAllClients(){
        return clientService.getAllClients();
    }

    // get by id
    @GetMapping("/{id}")
    public ClientEntity getClientById(@PathVariable Long id){
        return clientService.getClientById(id);
    }

    //update
    @PutMapping("/update/{id}")
    public ClientEntity updaEntity(@PathVariable Long id,@RequestBody ClientEntity clientEntity){
        return clientService.updateClient(id,clientEntity);
    }

    // delete by id
    @DeleteMapping("/delete/{id}")
    public String deleteClientById(@PathVariable Long id){
        return clientService.deleteClient(id);
    }

    // delete all
    @DeleteMapping("delete-all")
    public String deleteAll(@PathVariable Long id){
        return clientService.deleteAllClients();
    }

    @PostMapping("/create")
public ResponseEntity<ClientEntity> createClient(@RequestBody ClientEntity clientEntity){
    // Save client in DB
    ClientEntity savedClient = clientService.createClient(clientEntity);

    // Send email
    String emailBody = "Full Name: " + savedClient.getName()
            + "\nCompany: " + savedClient.getCompanyName()
            + "\nEmail: " + savedClient.getEmail()
            + "\nPhone: " + savedClient.getPhone()
            + "\nSubject: " + savedClient.getSubject()
            + "\nMessage: " + savedClient.getMessage();

    try {
        emailService.sendEmail("1969boogeymen@gmail.com", 
                                "New Client Form Submission: " + savedClient.getSubject(),
                                emailBody);
    } catch (Exception e) {
        e.printStackTrace();
    }

    return ResponseEntity.ok(savedClient);
}




    @Autowired
    private  EmailService emailService;

    @PostMapping("/submit-client-form")
    public String handleClientForm(
            @RequestParam String fullName,
            @RequestParam String company,
            @RequestParam String email,
            @RequestParam String phone,
            @RequestParam String subject,
            @RequestParam String message
    ) {
        // Build email body
        String emailBody = "Full Name: " + fullName
                + "\nCompany: " + company
                + "\nEmail: " + email
                + "\nPhone: " + phone
                + "\nSubject: " + subject
                + "\nMessage: " + message;

        try {
            emailService.sendEmail("1969boogeymen@gmail.com", "New Client Form Submission: " + subject, emailBody);
            return "Form submitted and email sent successfully!";
        } catch (Exception e) {
            e.printStackTrace();
            return "Form submitted but failed to send email!";
        }
    }

}




